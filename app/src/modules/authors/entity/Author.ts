import { Entity, Property, Relation, ApiResource } from '@bunara/metadata';
import type { Book } from '../../books/entity/Book';

@Entity({ tableName: 'authors' })
@ApiResource({
  path: '/api/authors',
  operations: ['list', 'read', 'create', 'update', 'delete'],
  paginationEnabled: true,
})
export class Author {
  @Property({ type: 'uuid', primary: true })
  id!: string;

  @Property({ type: 'string', required: true })
  name!: string;

  @Property({ type: 'text', nullable: true })
  bio?: string;

  @Property({ type: 'string', nullable: true })
  email?: string;

  @Relation({
    type: 'one-to-many',
    target: 'Book',
    inverseSide: 'author',
  })
  books!: Book[];

  @Property({ type: 'date' })
  createdAt!: Date;

  @Property({ type: 'date' })
  updatedAt!: Date;
}

