import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { FormulaTableAttributes, ProductDefinitionTableAttributes, RawMaterialTableAttributes } from '../constants/db-constants';
import { ProductDefinitionEntity } from './product-definition-entity';
import { RawMaterialEntity } from './raw-material-entity';

@Entity({ name: FormulaTableAttributes.TABLE_NAME })
export class FormulaEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: FormulaTableAttributes.FORMULA_CODE_COL, type: 'varchar', length: 100, nullable: false, unique: false })
    formulaCode!: string;

    @Column({
        name: FormulaTableAttributes.QUANTITY_COL,
        type: 'decimal',
        precision: 15,
        scale: 3,
        transformer: { to: (value: number) => value, from: (value: string) => parseFloat(value) },
    })
    quantity!: number;

    /* Relations */

    @ManyToOne(() => ProductDefinitionEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: ProductDefinitionTableAttributes.FK_COL })
    productDefinition!: ProductDefinitionEntity;

    @ManyToOne(() => RawMaterialEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: RawMaterialTableAttributes.FK_COL })
    rawMaterial!: RawMaterialEntity;
}
