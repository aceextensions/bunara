/**
 * JSON:API Serializer
 * JSON:API format with relationships
 */
export class JsonApiSerializer {
  serialize(data: any, type: string, relationships: Record<string, any> = {}): any {
    return {
      data: {
        type,
        id: data.id,
        attributes: { ...data },
        relationships,
      },
    };
  }
}

