import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { CommentTableAttributes } from '../constants/db-constants';

@Entity({ name: CommentTableAttributes.TABLE_NAME })
export class CommentEntity {
    constructor(data: string) {
        this.data = data;
    }

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: CommentTableAttributes.DATA_COL })
    data!: string;
}
