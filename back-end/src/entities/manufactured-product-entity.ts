import { Column, CreateDateColumn, Entity, Generated, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import {
    CommentTableAttributes,
    CommonTableAttributes,
    ManufacturedProductTableAttributes,
    ProductDefinitionTableAttributes,
} from '../constants/db-constants';
import { ProductDefinitionEntity } from './product-definition-entity';
import { CommentEntity } from './comment-entity';
import { PickedStockEntity } from './picked-stock-entity';

@Entity({ name: ManufacturedProductTableAttributes.TABLE_NAME })
export class ManufacturedProductEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Generated('uuid')
    @Column({ name: CommonTableAttributes.REF_ID_COL, unique: true, nullable: false, length: 36 })
    refId!: string;

    @Column({ name: ManufacturedProductTableAttributes.BATCH_NUMBER_COL, type: 'varchar', length: 30 })
    batchNumber!: string;

    @Column({ name: ManufacturedProductTableAttributes.FORMULA_COL, nullable: false, type: 'varchar', length: 100, update: false })
    formulaUsed!: string;

    @Column({ name: ManufacturedProductTableAttributes.EXPIRY_DATE_COL, type: 'date' })
    expiryDate!: string;

    @Column({ name: ManufacturedProductTableAttributes.QUANTITY_PRODUCED_COL, type: 'int' })
    quantityProduced!: number;

    @Column({
        name: ManufacturedProductTableAttributes.RAW_MATERIAL_COST,
        type: 'decimal',
        precision: 30,
        scale: 2,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    rawMaterialCost!: number;

    @Column({
        name: ManufacturedProductTableAttributes.MANUFACTURING_COST,
        type: 'decimal',
        precision: 30,
        scale: 2,
        nullable: true,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    manufacturingCost?: number | null;

    @Column({
        name: ManufacturedProductTableAttributes.TOTAL_COST,
        type: 'decimal',
        precision: 30,
        scale: 2,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    totalCost?: number;

    @Column({
        name: ManufacturedProductTableAttributes.UNIT_COST,
        type: 'decimal',
        precision: 30,
        scale: 2,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    unitCost!: number;

    @CreateDateColumn({ name: ManufacturedProductTableAttributes.CREATED_AT_COL, type: 'timestamp' })
    createdAt!: Date;

    /* joint relations */

    @ManyToOne(() => ProductDefinitionEntity, (productDefinition) => productDefinition.manufacturedProducts, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: ProductDefinitionTableAttributes.FK_COL })
    productDefinition!: ProductDefinitionEntity;

    @OneToOne(() => CommentEntity, { nullable: true, cascade: true })
    @JoinColumn({ name: CommentTableAttributes.FK_COL })
    comment?: CommentEntity | null;

    /* other relations */

    @OneToMany(() => PickedStockEntity, (pickedStock) => pickedStock.manufacturedProduct)
    pickedStocks?: PickedStockEntity[];
}
