import 'reflect-metadata';
import type { Constructor } from '@bunara/core';
import { getEntityMetadata, getPropertyMetadata, getRelationMetadata } from '../decorators';
import type { EntityMetadata, FieldMetadata, GridFieldMetadata } from '../types';

/**
 * Metadata Collector
 * Collects and organizes metadata from entity decorators
 */
export class MetadataCollector {
  private entities = new Map<Constructor, EntityMetadata>();

  /**
   * Collect metadata from an entity class
   */
  collect(target: Constructor): EntityMetadata {
    if (this.entities.has(target)) {
      return this.entities.get(target)!;
    }

    const entityMeta = getEntityMetadata(target);
    if (!entityMeta) {
      throw new Error(`Class ${target.name} is not decorated with @Entity`);
    }

    const properties = getPropertyMetadata(target.prototype);
    const relations = getRelationMetadata(target.prototype);

    const metadata: EntityMetadata = {
      name: target.name,
      target,
      tableName: entityMeta.tableName,
      properties,
      relations,
      apiResource: entityMeta.apiResource,
    };

    this.entities.set(target, metadata);
    return metadata;
  }

  /**
   * Get metadata for an entity
   */
  get(target: Constructor): EntityMetadata | undefined {
    return this.entities.get(target);
  }

  /**
   * Get all collected entities
   */
  getAll(): EntityMetadata[] {
    return Array.from(this.entities.values());
  }

  /**
   * Get field metadata for form generation
   */
  getFieldMetadata(target: Constructor): FieldMetadata[] {
    const metadata = this.get(target);
    if (!metadata) {
      return [];
    }

    const fields: FieldMetadata[] = [];

    metadata.properties.forEach((prop) => {
      fields.push({
        name: prop.name,
        type: prop.type,
        required: prop.required ?? false,
        nullable: prop.nullable ?? true,
        validation: {
          required: prop.required,
          type: prop.type,
        },
        ui: {
          component: this.getComponentForType(prop.type),
        },
      });
    });

    return fields;
  }

  /**
   * Get grid field metadata
   */
  getGridFieldMetadata(target: Constructor): GridFieldMetadata[] {
    const metadata = this.get(target);
    if (!metadata) {
      return [];
    }

    const fields: GridFieldMetadata[] = [];

    metadata.properties.forEach((prop) => {
      fields.push({
        name: prop.name,
        label: this.capitalize(prop.name),
        type: prop.type,
        sortable: true,
        filterable: true,
        align: prop.type === 'number' ? 'right' : 'left',
      });
    });

    return fields;
  }

  /**
   * Get component name for property type
   */
  private getComponentForType(type: string): string {
    const componentMap: Record<string, string> = {
      string: 'Input',
      number: 'NumberInput',
      boolean: 'Checkbox',
      date: 'DatePicker',
      uuid: 'Input',
      json: 'Textarea',
      text: 'Textarea',
    };
    return componentMap[type] || 'Input';
  }

  /**
   * Capitalize first letter
   */
  private capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Clear all collected metadata
   */
  clear(): void {
    this.entities.clear();
  }
}

