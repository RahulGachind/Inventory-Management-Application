import { Entity, PrimaryGeneratedColumn, Generated, Column, CreateDateColumn, UpdateDateColumn, JoinColumn, OneToOne, ManyToOne } from 'typeorm';
import {
    CommentTableAttributes,
    CommonTableAttributes,
    RawMaterialTableAttributes,
    StockTableAttributes,
    SupplierTableAttributes,
} from '../constants/db-constants';
import { CommentEntity } from './comment-entity';
import { SupplierEntity } from './supplier-entity';
import { RawMaterialEntity } from './raw-material-entity';
import { StockStatus } from '../constants/type-constants';

@Entity({ name: StockTableAttributes.TABLE_NAME })
export class StockEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Generated('uuid')
    @Column({ name: CommonTableAttributes.REF_ID_COL, unique: true, nullable: false, length: 36 })
    refId!: string;

    @Column({ name: StockTableAttributes.STOCK_CODE_COL, unique: true, nullable: false, type: 'varchar', length: 50 })
    stockCode!: string;

    @Column({
        name: StockTableAttributes.STOCK_QUANTITY_COL,
        type: 'decimal',
        precision: 15,
        scale: 3,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    stockQuantity!: number;

    @Column({
        name: StockTableAttributes.COST_PER_UNIT_COL,
        type: 'decimal',
        precision: 15,
        scale: 2,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    costPerUnit!: number;

    @Column({
        name: StockTableAttributes.PURCHASE_COST_COL,
        type: 'decimal',
        precision: 30,
        scale: 2,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    purchaseCost!: number;

    @Column({ name: StockTableAttributes.EXPIRY_DATE_COL, type: 'date' })
    expiryDate!: string;

    @Column({ name: StockTableAttributes.STATUS_COL, type: 'varchar', length: 50, nullable: false, default: StockStatus.AVAILABLE })
    status!: string;

    @CreateDateColumn({ name: StockTableAttributes.CREATED_AT_COL, type: 'timestamp' })
    createdAt!: Date;

    @UpdateDateColumn({ name: StockTableAttributes.LAST_UPDATED_COL, type: 'timestamp' })
    lastUpdated!: Date;

    /* relations */

    @OneToOne(() => CommentEntity, { nullable: true, cascade: true })
    @JoinColumn({ name: CommentTableAttributes.FK_COL })
    comment?: CommentEntity | null;

    @ManyToOne(() => SupplierEntity, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: SupplierTableAttributes.FK_COL })
    supplier?: SupplierEntity | null;

    @ManyToOne(() => RawMaterialEntity, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: RawMaterialTableAttributes.FK_COL })
    rawMaterial!: RawMaterialEntity;
}
