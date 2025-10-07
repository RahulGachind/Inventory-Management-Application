import { Entity, PrimaryGeneratedColumn, Generated, Column, OneToMany } from 'typeorm';
import { CommonTableAttributes, UnitTableAttributes } from '../constants/db-constants';
import { ParticipantEntity } from './participant-entity';

@Entity({ name: UnitTableAttributes.TABLE_NAME })
export class MetricUnitEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Generated('uuid')
    @Column({ name: CommonTableAttributes.REF_ID_COL, unique: true, nullable: false, length: 36 })
    refId!: string;

    @Column({ name: UnitTableAttributes.NAME_COL, type: 'varchar', unique: true, length: 50 })
    name!: string;
}
