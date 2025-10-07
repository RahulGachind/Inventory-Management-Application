import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ManufacturedProductTableAttributes, PickedStockTableAttributes, StockTableAttributes } from '../constants/db-constants';
import { ManufacturedProductEntity } from './manufactured-product-entity';
import { StockEntity } from './stock-entity';

@Entity({ name: PickedStockTableAttributes.TABLE_NAME })
export class PickedStockEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({
        name: PickedStockTableAttributes.QUANTITY_COL,
        type: 'decimal',
        precision: 15,
        scale: 3,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    quantity!: number;

    /* Relations */

    @ManyToOne(() => ManufacturedProductEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: ManufacturedProductTableAttributes.FK_COL })
    manufacturedProduct!: ManufacturedProductEntity;

    @ManyToOne(() => StockEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: StockTableAttributes.FK_COL })
    stock!: StockEntity;
}
