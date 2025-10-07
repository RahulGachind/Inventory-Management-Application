import { Column, CreateDateColumn, Entity, Generated, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CommentTableAttributes, CommonTableAttributes, SupplierTableAttributes } from '../constants/db-constants';
import { CommentEntity } from './comment-entity';
import { StockEntity } from './stock-entity';

@Entity({ name: SupplierTableAttributes.TABLE_NAME })
export class SupplierEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Generated('uuid')
    @Column({ name: CommonTableAttributes.REF_ID_COL, unique: true, nullable: false, length: 36 })
    refId!: string;

    @Column({ name: SupplierTableAttributes.NAME_COL, type: 'varchar', length: 150, unique: true, nullable: false })
    name!: string;

    @Column({ name: SupplierTableAttributes.DESCRIPTION_COL, type: 'varchar', nullable: true })
    description?: string | null;

    @Column({ name: SupplierTableAttributes.CONTACT_PERSON_COL, type: 'varchar', nullable: true, length: 150 })
    contactPerson?: string | null;

    @Column({ name: SupplierTableAttributes.PHONE_NUMBER_COL, type: 'varchar', nullable: true, length: 20 })
    phoneNumber?: string | null;

    @Column({ name: SupplierTableAttributes.EMAIL_COL, type: 'varchar', nullable: true })
    email?: string | null;

    @Column({ name: SupplierTableAttributes.ADDRESS_COL, type: 'varchar', nullable: true })
    address?: string | null;

    @Column({ name: SupplierTableAttributes.POSTAL_CODE_COL, type: 'varchar', length: 10, nullable: true })
    postalCode?: string | null;

    @CreateDateColumn({ name: SupplierTableAttributes.CREATED_AT_COL, type: 'timestamp' })
    createdAt!: Date;

    /* relations */

    @OneToOne(() => CommentEntity, { nullable: true, cascade: true })
    @JoinColumn({ name: CommentTableAttributes.FK_COL })
    comment?: CommentEntity | null;

    @OneToMany(() => StockEntity, (stock) => stock.supplier)
    stocks?: StockEntity[];
}
