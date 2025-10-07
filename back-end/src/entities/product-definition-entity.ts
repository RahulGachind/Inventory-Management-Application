import { Column, CreateDateColumn, Entity, Generated, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { CommentTableAttributes, CommonTableAttributes, ProductDefinitionTableAttributes } from '../constants/db-constants';
import { CommentEntity } from './comment-entity';
import { ManufacturedProductEntity } from './manufactured-product-entity';
import { FormulaEntity } from './formula-entity';

@Entity({ name: ProductDefinitionTableAttributes.TABLE_NAME })
export class ProductDefinitionEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Generated('uuid')
    @Column({ name: CommonTableAttributes.REF_ID_COL, unique: true, nullable: false, length: 36 })
    refId!: string;

    @Column({ name: ProductDefinitionTableAttributes.PRODUCT_TAG_COL, type: 'varchar', length: 50, unique: true })
    productTag!: string;

    @Column({ name: ProductDefinitionTableAttributes.NAME_COL, type: 'varchar', length: 150, unique: true })
    name!: string;

    @Column({ name: ProductDefinitionTableAttributes.DESCRIPTION_COL, type: 'varchar', nullable: true })
    description?: string|null;

    @Column({ name: ProductDefinitionTableAttributes.CATEGORY_COL, nullable: false, type: 'varchar', length: 100 })
    category!: string;

    @Column({ name: ProductDefinitionTableAttributes.FORMULA_COL, nullable: false, type: 'varchar', length: 100 })
    formula!: string;

    @CreateDateColumn({ name: ProductDefinitionTableAttributes.CREATED_AT_COL, type: 'timestamp' })
    createdAt!: Date;

    @UpdateDateColumn({ name: ProductDefinitionTableAttributes.LAST_UPDATED_COL, type: 'timestamp' })
    lastUpdated!: Date;

    /* joint relations */

    @OneToOne(() => CommentEntity, { nullable: true, cascade: true })
    @JoinColumn({ name: CommentTableAttributes.FK_COL })
    comment?: CommentEntity | null;

    /* other relations */

    @OneToMany(() => ManufacturedProductEntity, (manufacturedProduct) => manufacturedProduct.productDefinition)
    manufacturedProducts?: ManufacturedProductEntity[];

    @OneToMany(() => FormulaEntity, (formula) => formula.productDefinition, { cascade: ['insert'] })
    formulaRawMaterials?: FormulaEntity[];
}
