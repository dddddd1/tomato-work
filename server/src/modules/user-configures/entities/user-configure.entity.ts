import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm'
import { DateEntity } from '@/entities/date.entity'

@Entity('user_configures')
export class UserConfigure extends DateEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  id: string

  @Column({ unique: true })
  uid: number

  @Column({ name: 'is_task_notify', default: true, comment: '待办任务通知' })
  isTaskNotify: boolean

  @Column({ name: 'is_matter_notify', default: true, comment: '提醒事项通知' })
  isMatterNotify: boolean

  @Column({
    name: 'server_chan_sckey',
    default: '',
    comment: '企业微信API KEY',
  })
  serverChanSckey: string

  @Column({
    name: 'private_password_hash',
    default: '',
    comment: '私密备忘录密码哈希',
  })
  privatePasswordHash: string

  @Column({
    name: 'private_password_question',
    default: '',
    comment: '私密备忘录密码提示问题',
  })
  privatePasswordQuestion: string

  @Column({
    name: 'private_password_answer',
    default: '',
    comment: '私密备忘录密码提示答案（加密）',
  })
  privatePasswordAnswer: string
}
