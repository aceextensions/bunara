import { Entity, Property, Relation, ApiResource } from '@bunara/metadata';
import type { Book } from '../../books/entity/Book';

@Entity({ tableName: 'categories' })
@ApiResource({
  path: '/api/categories',
  operations: ['list', 'read', 'create', 'update', 'delete'],
  paginationEnabled: true,
})
export class Category {
  @Property({ type: 'uuid', primary: true })
  id!: string;

  @Property({ type: 'string', required: true })
  name!: string;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @Property({ type: 'string', nullable: true })
  slug?: string;

  @Relation({
    type: 'many-to-many',
    target: 'Book',
    inverseSide: 'categories',
  })
  books!: Book[];

  @Property({ type: 'date' })
  createdAt!: Date;

  @Property({ type: 'date' })
  updatedAt!: Date;
}

