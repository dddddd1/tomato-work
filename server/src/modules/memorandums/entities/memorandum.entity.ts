import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm'
import { DateEntity } from '@/entities/date.entity'

@Entity('memorandums')
export class Memorandum extends DateEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column()
  uid: number

  @Column({ name: 'sort_index', default: 0 })
  sortIndex: number

  @Column()
  title: string

  @Column({ type: 'longtext', nullable: true })
  markdown: string

  @Column({ name: 'is_private', default: false, comment: '是否为私密备忘录' })
  isPrivate: boolean

  @Column({ name: 'tag_ids', type: 'simple-array', nullable: true, comment: '标签ID列表' })
  tagIds: string[]
}
