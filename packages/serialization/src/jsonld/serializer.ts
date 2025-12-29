/**
 * JSON-LD Serializer
 * JSON-LD format with context
 */
export class JsonLdSerializer {
  serialize(data: any, context: Record<string, any> = {}): any {
    return {
      '@context': context,
      ...data,
    };
  }
}

