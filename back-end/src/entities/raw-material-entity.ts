import { Column, CreateDateColumn, Entity, Generated, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CommentTableAttributes, CommonTableAttributes, RawMaterialTableAttributes, UnitTableAttributes } from '../constants/db-constants';
import { CommentEntity } from './comment-entity';
import { MetricUnitEntity } from './metric-unit-entity';
import { StockEntity } from './stock-entity';

@Entity({ name: RawMaterialTableAttributes.TABLE_NAME })
export class RawMaterialEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Generated('uuid')
    @Column({ name: CommonTableAttributes.REF_ID_COL, unique: true, nullable: false, length: 36 })
    refId!: string;

    @Column({ name: RawMaterialTableAttributes.NAME_COL, type: 'varchar', unique: true })
    name!: string;

    @Column({ name: RawMaterialTableAttributes.DESCRIPTION_COL, type: 'varchar', nullable: true })
    description?: string | null;

    @Column({
        name: RawMaterialTableAttributes.MIN_STOCK_LEVEL_COL,
        type: 'decimal',
        precision: 15,
        scale: 3,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    minStockLevel!: number;

    @Column({
        name: RawMaterialTableAttributes.MAX_STOCK_LEVEL_COL,
        type: 'decimal',
        precision: 15,
        scale: 3,
        nullable: true,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    maxStockLevel?: number | null;

    @CreateDateColumn({ name: RawMaterialTableAttributes.CREATED_AT_COL, type: 'timestamp' })
    createdAt!: Date;

    /* relations */

    @ManyToOne(() => MetricUnitEntity, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: UnitTableAttributes.FK_COL })
    metricUnit!: MetricUnitEntity;

    @OneToOne(() => CommentEntity, { nullable: true, cascade: true })
    @JoinColumn({ name: CommentTableAttributes.FK_COL })
    comment?: CommentEntity | null;

    /* references */

    @OneToMany(() => StockEntity, (stock) => stock.rawMaterial)
    stocks?: StockEntity[];
}
