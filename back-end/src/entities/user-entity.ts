import { Column, Entity, Generated, PrimaryGeneratedColumn } from 'typeorm';
import { CommonTableAttributes, UserTableAttributes } from '../constants/db-constants';
import { RoleTypes } from '../constants/type-constants';

@Entity({ name: UserTableAttributes.TABLE_NAME })
export class UserEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Generated('uuid')
    @Column({ name: CommonTableAttributes.REF_ID_COL, unique: true, nullable: false, length: 36 })
    refId!: string;

    @Column({ name: UserTableAttributes.FIRST_NAME_COL })
    firstName!: string;

    @Column({ name: UserTableAttributes.LAST_NAME_COL })
    lastName!: string;

    @Column({ name: UserTableAttributes.PASSWORD_COL })
    password!: string;

    @Column({ name: UserTableAttributes.EMAIL_COL, unique: true })
    email!: string;

    @Column({
        name: UserTableAttributes.ROLE_COL,
        default: RoleTypes.USER,
    })
    role!: string;
}
