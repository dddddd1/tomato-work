import { Controller, Post, Body, UseGuards } from '@nestjs/common'
import { UserAuthGuard } from '@/guards/user-auth.guard'
import { TagsService } from './tags.service'
import { CreateTagDto } from './dto/create-tag.dto'
import { UpdateTagDto } from './dto/update-tag.dto'
import { User } from '@/decorators/user.decorator'
import { GetTagDto } from './dto/get-tag.dto'

@Controller('tag')
@UseGuards(UserAuthGuard)
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Post('add')
  create(@User() user, @Body() createTagDto: CreateTagDto) {
    return this.tagsService.create(user.uid, createTagDto)
  }

  @Post('getAll')
  findAll(@User() user, @Body() getTagDto: GetTagDto) {
    return this.tagsService.findAll(user.uid, getTagDto)
  }

  @Post('get')
  findOne(@User() user, @Body('id') id: string) {
    return this.tagsService.findOne(id, user.uid)
  }

  @Post('update')
  update(@User() user, @Body() updateTagDto: UpdateTagDto) {
    return this.tagsService.update(user.uid, updateTagDto)
  }

  @Post('delete')
  remove(@User() user, @Body('id') id: string) {
    return this.tagsService.remove(id, user.uid)
  }
}
