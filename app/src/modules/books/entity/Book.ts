import { Entity, Property, Relation, ApiResource } from '@bunara/metadata';
import type { Author } from '../../authors/entity/Author';
import type { Category } from '../../categories/entity/Category';

@Entity({ tableName: 'books' })
@ApiResource({
  path: '/api/books',
  operations: ['list', 'read', 'create', 'update', 'delete'],
  paginationEnabled: true,
  paginationItemsPerPage: 30,
})



export class Book {
  @Property({ type: 'uuid', primary: true })
  id!: string;

  /**
   * Book title
   * @validation required, min 1 char, max 255 chars
   */
  @Property({ type: 'string', required: true })
  title!: string;

  /**
   * International Standard Book Number
   * @validation required, must match ISBN format if provided
   */
  @Property({ type: 'string', required: true })
  isbn?: string;

  /**
   * Book price
   * @validation required, must be >= 0 if provided
   */
  @Property({ type: 'number', required: true })
  price?: number;

  /**
   * Book description
   * @validation optional, max 5000 characters if provided
   */
  @Property({ type: 'text', nullable: true })
  description?: string;

  @Relation({
    type: 'many-to-one',
    target: 'Author',
    joinColumn: 'author_id',
  })
  author!: Author;

  @Relation({
    type: 'many-to-many',
    target: 'Category',
    joinTable: 'book_categories',
  })
  categories!: Category[];

  @Property({ type: 'date' })
  createdAt!: Date;

  @Property({ type: 'date' })
  updatedAt!: Date;
}

