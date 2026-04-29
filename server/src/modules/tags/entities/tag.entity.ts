import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm'
import { DateEntity } from '@/entities/date.entity'

@Entity('tags')
export class Tag extends DateEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column()
  uid: number

  @Column({ name: 'tag_name' })
  tagName: string

  @Column({ name: 'tag_color', default: '#1890ff', comment: '标签颜色' })
  tagColor: string

  @Column({ name: 'module_type', comment: '模块类型: todo, task, log, memorandum' })
  moduleType: string
}
