/**
 * Common attributes for tables across the application(database).
 */
export const CommonTableAttributes = Object.freeze({
    ID_COL: 'id',
    REF_ID_COL: 'ref_id',
});

/* Application Table Attributes */

export const UserTableAttributes = Object.freeze({
    TABLE_NAME: 'users',
    FIRST_NAME_COL: 'first_name',
    LAST_NAME_COL: 'last_name',
    EMAIL_COL: 'email',
    PASSWORD_COL: 'password',
    ROLE_COL: 'role',
    FK_COL: 'user_id',
});

export const SupplierTableAttributes = Object.freeze({
    TABLE_NAME: 'suppliers',
    NAME_COL: 'name',
    DESCRIPTION_COL: 'description',
    CONTACT_PERSON_COL: 'contact_person',
    PHONE_NUMBER_COL: 'phone_number',
    EMAIL_COL: 'email',
    ADDRESS_COL: 'address',
    POSTAL_CODE_COL: 'postal_code',
    CREATED_AT_COL: 'created_at',
    FK_COL: 'supplier_id',
});

export const UnitTableAttributes = Object.freeze({
    TABLE_NAME: 'metric_units',
    NAME_COL: 'name',
    FK_COL: 'metric_unit_id',
});

export const RawMaterialTableAttributes = Object.freeze({
    TABLE_NAME: 'raw_materials',
    NAME_COL: 'name',
    DESCRIPTION_COL: 'description',
    MIN_STOCK_LEVEL_COL: 'min_stock_level',
    MAX_STOCK_LEVEL_COL: 'max_stock_level',
    CREATED_AT_COL: 'created_at',
    LAST_UPDATED_COL: 'last_updated',
    FK_COL: 'raw_material_id',
});

export const StockTableAttributes = Object.freeze({
    TABLE_NAME: 'stocks',
    STOCK_CODE_COL: 'stock_code',
    STOCK_QUANTITY_COL: 'stock_quantity',
    COST_PER_UNIT_COL: 'cost_per_unit',
    PURCHASE_COST_COL: 'purchase_cost',
    EXPIRY_DATE_COL: 'expiry_date',
    STATUS_COL: 'status',
    CREATED_AT_COL: 'created_at',
    LAST_UPDATED_COL: 'last_updated',
    FK_COL: 'stock_id',
});

export const ProductDefinitionTableAttributes = Object.freeze({
    TABLE_NAME: 'product_definitions',
    PRODUCT_TAG_COL: 'product_tag',
    NAME_COL: 'name',
    DESCRIPTION_COL: 'description',
    CATEGORY_COL: 'category',
    FORMULA_COL: 'formula',
    CREATED_AT_COL: 'created_at',
    LAST_UPDATED_COL: 'last_updated',
    FK_COL: 'product_def_id',
});

export const ManufacturedProductTableAttributes = Object.freeze({
    TABLE_NAME: 'manufactured_products',
    BATCH_NUMBER_COL: 'batch_number',
    FORMULA_COL: 'formula_used',
    QUANTITY_PRODUCED_COL: 'quantity_produced',
    EXPIRY_DATE_COL: 'expiry_date',
    RAW_MATERIAL_COST: 'raw_material_cost',
    MANUFACTURING_COST: 'manufacturing_cost',
    TOTAL_COST: 'total_cost',
    UNIT_COST: 'unit_cost',
    CREATED_AT_COL: 'created_at',
    FK_COL: 'manufactured_product_id',
});

/* Mapping tables */

export const FormulaTableAttributes = Object.freeze({
    TABLE_NAME: 'formulae',
    FORMULA_CODE_COL: 'formula_code',
    QUANTITY_COL: 'quantity',
});

export const PickedStockTableAttributes = Object.freeze({
    TABLE_NAME: 'picked_stocks',
    QUANTITY_COL: 'quantity',
});

/* Common tables */

export const CommentTableAttributes = Object.freeze({
    TABLE_NAME: 'comments',
    DATA_COL: 'data',
    FK_COL: 'comment_id',
});
