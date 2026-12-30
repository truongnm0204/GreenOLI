import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import * as XLSX from "xlsx";

import { LEAD_STATUS_OPTIONS } from "@/lib/lead-status";
import type { Lead } from "@/payload-types";

export type LeadRow = Pick<Lead, "fullName" | "email" | "phone" | "subject" | "message" | "status" | "createdAt">;

const SHEET_NAME = "Liên hệ";
const HEADERS = ["STT", "Họ tên", "Email", "Số điện thoại", "Tiêu đề", "Nội dung", "Trạng thái", "Ngày gửi"];
const MIN_WIDTH = 6;
const MAX_WIDTH = 60;
/** Giới hạn ký tự một ô của Excel; dài hơn thì SheetJS báo lỗi. */
const MAX_CELL_LENGTH = 32_767;

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** dd/MM/yyyy HH:mm theo giờ Việt Nam. */
const formatDate = (iso: string) => dateFormat.format(new Date(iso)).replace(",", "");

/** Khách tự nhập nội dung: thêm ' để Excel không hiểu chuỗi là công thức (formula injection). */
function safeText(value: string | null | undefined) {
  const text = value ?? "";
  return (/^\s*[=+\-@]/.test(text) ? `'${text}` : text).slice(0, MAX_CELL_LENGTH);
}

const statusLabel = (status: string) => LEAD_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;

function columnWidth(rows: (string | number)[][], column: number) {
  let longest = MIN_WIDTH;
  for (const row of rows) {
    for (const line of String(row[column]).split("\n")) longest = Math.max(longest, line.length + 2);
  }
  return { wch: Math.min(longest, MAX_WIDTH) };
}

function replaceOnce(xml: string, search: string | RegExp, replacement: string) {
  const next = xml.replace(search, replacement);
  if (next === xml) throw new Error(`Không gắn được định dạng Excel: ${search}`);
  return next;
}

/**
 * SheetJS bản cộng đồng không ghi được định dạng ô, nên sửa thẳng XML trong file .xlsx:
 * kiểu 1 = chữ đậm (dòng tiêu đề), kiểu 2 = tự xuống dòng, căn trên (các dòng dữ liệu).
 */
function applyStyles(xlsx: Uint8Array) {
  const files = unzipSync(xlsx);
  const stylesPath = "xl/styles.xml";
  const sheetPath = "xl/worksheets/sheet1.xml";

  let styles = strFromU8(files[stylesPath]);
  styles = replaceOnce(
    styles,
    /<fonts count="1">(<font>)(.*?<\/font>)<\/fonts>/,
    '<fonts count="2">$1$2<font><b/>$2</fonts>',
  );
  styles = replaceOnce(
    styles,
    /<cellXfs count="1">(.*?)<\/cellXfs>/,
    '<cellXfs count="3">$1' +
      '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      "</cellXfs>",
  );
  files[stylesPath] = strToU8(styles);

  const sheet = strFromU8(files[sheetPath]);
  files[sheetPath] = strToU8(
    sheet.replace(/<c r="([A-Z]+)(\d+)"/g, (cell, _column, row) => `${cell} s="${row === "1" ? 1 : 2}"`),
  );
  return zipSync(files);
}

/** Tạo file .xlsx danh sách liên hệ, giữ nguyên thứ tự truyền vào. */
export function buildLeadsWorkbook(leads: LeadRow[]) {
  const rows = [
    HEADERS,
    ...leads.map((lead, index) => [
      index + 1,
      safeText(lead.fullName),
      safeText(lead.email),
      safeText(lead.phone),
      safeText(lead.subject),
      safeText(lead.message),
      statusLabel(lead.status),
      formatDate(lead.createdAt),
    ]),
  ];
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet["!cols"] = HEADERS.map((_, column) => columnWidth(rows, column));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, SHEET_NAME);
  return applyStyles(XLSX.write(workbook, { type: "buffer", bookType: "xlsx", bookSST: true }));
}
