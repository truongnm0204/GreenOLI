import * as migration_20260703_035613_initial from './20260703_035613_initial';
import * as migration_20260703_080826_phase02_collections from './20260703_080826_phase02_collections';
import * as migration_20260708_130046 from './20260708_130046';
import * as migration_20260708_134955_add_brands_collection from './20260708_134955_add_brands_collection';
import * as migration_20260804_084902 from './20260804_084902';
import * as migration_20260804_add_packaging_units_collection from './20260804_add_packaging_units_collection';
import * as migration_20260804_add_description_and_attachments from './20260804_add_description_and_attachments';
import * as migration_20260907_add_is_featured_to_products from './20260907_add_is_featured_to_products';
import * as migration_20261229_make_product_content_optional from './20261229_make_product_content_optional';
import * as migration_20261229_add_site_settings_global from './20261229_add_site_settings_global';
import * as migration_20261229_add_mail_settings_global from './20261229_add_mail_settings_global';
import * as migration_20261229_add_products_search_text from './20261229_add_products_search_text';
import * as migration_20261229_add_tet_effect_toggles from './20261229_add_tet_effect_toggles';
import * as migration_20261229_add_banners_collection from './20261229_add_banners_collection';

export const migrations = [
  {
    up: migration_20260703_035613_initial.up,
    down: migration_20260703_035613_initial.down,
    name: '20260703_035613_initial',
  },
  {
    up: migration_20260703_080826_phase02_collections.up,
    down: migration_20260703_080826_phase02_collections.down,
    name: '20260703_080826_phase02_collections',
  },
  {
    up: migration_20260708_130046.up,
    down: migration_20260708_130046.down,
    name: '20260708_130046',
  },
  {
    up: migration_20260708_134955_add_brands_collection.up,
    down: migration_20260708_134955_add_brands_collection.down,
    name: '20260708_134955_add_brands_collection',
  },
  {
    up: migration_20260804_084902.up,
    down: migration_20260804_084902.down,
    name: '20260804_084902',
  },
  {
    up: migration_20260804_add_packaging_units_collection.up,
    down: migration_20260804_add_packaging_units_collection.down,
    name: '20260804_add_packaging_units_collection',
  },
  {
    up: migration_20260804_add_description_and_attachments.up,
    down: migration_20260804_add_description_and_attachments.down,
    name: '20260804_add_description_and_attachments',
  },
  {
    up: migration_20260907_add_is_featured_to_products.up,
    down: migration_20260907_add_is_featured_to_products.down,
    name: '20260907_add_is_featured_to_products',
  },
  {
    up: migration_20261229_make_product_content_optional.up,
    down: migration_20261229_make_product_content_optional.down,
    name: '20261229_make_product_content_optional',
  },
  {
    up: migration_20261229_add_site_settings_global.up,
    down: migration_20261229_add_site_settings_global.down,
    name: '20261229_add_site_settings_global',
  },
  {
    up: migration_20261229_add_mail_settings_global.up,
    down: migration_20261229_add_mail_settings_global.down,
    name: '20261229_add_mail_settings_global',
  },
  {
    up: migration_20261229_add_products_search_text.up,
    down: migration_20261229_add_products_search_text.down,
    name: '20261229_add_products_search_text',
  },
  {
    up: migration_20261229_add_tet_effect_toggles.up,
    down: migration_20261229_add_tet_effect_toggles.down,
    name: '20261229_add_tet_effect_toggles',
  },
  {
    up: migration_20261229_add_banners_collection.up,
    down: migration_20261229_add_banners_collection.down,
    name: '20261229_add_banners_collection',
  },
];
