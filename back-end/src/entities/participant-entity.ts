import { Column, CreateDateColumn, Entity, Generated, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import {
    CommentTableAttributes,
    CommonTableAttributes,
    RawMaterialTableAttributes,
    SupplierTableAttributes,
    UnitTableAttributes,
} from '../constants/db-constants';
import { ParticipantCategory, ParticipantStatus } from '../participant';
import { CommentEntity } from './comment-entity';
import { MetricUnitEntity } from './metric-unit-entity';

@Entity({ name: 'participants' })
export class ParticipantEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Generated('uuid')
    @Column({ name: CommonTableAttributes.REF_ID_COL, unique: true, nullable: false, length: 36 })
    refId!: string;

    @Column({ name: RawMaterialTableAttributes.NAME_COL, type: 'varchar', unique: true })
    name!: string;

    @Column({ name: RawMaterialTableAttributes.DESCRIPTION_COL, type: 'varchar', nullable: true })
    description?: string | null;

    @Column({ name: SupplierTableAttributes.PHONE_NUMBER_COL, type: 'varchar', length: 20 })
    phoneNumber!: string;

    @Column({ name: 'other_activity', type: 'varchar', nullable: true })
    otherActivity?: string | null;

    @Column({ name: SupplierTableAttributes.EMAIL_COL, type: 'varchar', nullable: true })
    email?: string | null;

    @Column({ name: 'category', type: 'varchar', nullable: false, default: ParticipantCategory.PARTICIPANT })
    category!: string;

    @Column({ name: 'other_category', type: 'varchar', nullable: true })
    otherCategory?: string;

    @Column({ name: 'status', type: 'varchar', nullable: false, default: ParticipantStatus.NONE })
    status!: string;

    @Column({ name: 'other_status', type: 'varchar', nullable: true })
    otherStatus?: string;

    @CreateDateColumn({ name: RawMaterialTableAttributes.CREATED_AT_COL, type: 'timestamp' })
    createdAt!: Date;

    /* relations */

    @ManyToOne(() => MetricUnitEntity, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'activity' })
    activity!: MetricUnitEntity;

    @OneToOne(() => CommentEntity, { nullable: true, cascade: true })
    @JoinColumn({ name: CommentTableAttributes.FK_COL })
    comment?: CommentEntity | null;
}
