import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm'
import { dateTransformer } from '@/utils/transformerUtils'

export const enum Priority {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
}

@Entity('todo_lists')
export class TodoList {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column()
  uid: number

  @Column('text')
  content: string

  @Column({ type: 'tinyint', default: 1, comment: '状态, 1=进行中, 2=完成' })
  status: number

  @Column({
    type: 'tinyint',
    default: Priority.MEDIUM,
    comment: '优先级, 1=低, 2=中, 3=高',
  })
  priority: number

  @Column({ name: 'tag_ids', type: 'simple-array', nullable: true, comment: '标签ID列表' })
  tagIds: string[]

  @CreateDateColumn({ name: 'created_at', transformer: dateTransformer() })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at', transformer: dateTransformer() })
  updatedAt: Date
}
