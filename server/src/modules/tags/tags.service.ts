import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository, In } from 'typeorm'
import { CreateTagDto } from './dto/create-tag.dto'
import { UpdateTagDto } from './dto/update-tag.dto'
import { Tag } from './entities/tag.entity'
import { GetTagDto } from './dto/get-tag.dto'

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
  ) {}

  async create(uid: number, createTagDto: CreateTagDto): Promise<Tag> {
    const newTag = this.tagsRepository.create({
      ...createTagDto,
      uid,
    })

    return this.tagsRepository.save(newTag)
  }

  async findAll(
    uid: number,
    getTagDto: GetTagDto,
  ): Promise<{ rows: Tag[]; count: number }> {
    const { moduleType, pageNo, pageSize } = getTagDto

    const where: any = { uid }
    if (moduleType) {
      where.moduleType = moduleType
    }

    const [rows, count] = await this.tagsRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: pageNo && pageSize && pageNo * pageSize,
      take: pageSize,
    })
    return {
      rows,
      count,
    }
  }

  async findOne(id: string, uid: number): Promise<Tag> {
    const tag = await this.tagsRepository.findOne({
      where: { id, uid },
    })

    if (!tag) {
      throw new NotFoundException('标签不存在')
    }

    return tag
  }

  async findByIds(ids: string[]): Promise<Tag[]> {
    return this.tagsRepository.findBy({
      id: In(ids),
    })
  }

  async update(uid: number, updateTagDto: UpdateTagDto): Promise<Tag> {
    const { id, ...updateData } = updateTagDto
    await this.tagsRepository.update({ id, uid }, updateData)
    return this.findOne(id, uid)
  }

  async remove(id: string, uid: number): Promise<void> {
    const ids = id.split(',')
    const result = await this.tagsRepository.delete({ id: In(ids), uid })
    if (result.affected === 0) {
      throw new NotFoundException('标签不存在')
    }
  }
}
