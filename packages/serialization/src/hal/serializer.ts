/**
 * HAL Serializer
 * HAL format with links
 */
export class HalSerializer {
  serialize(data: any, links: Record<string, string> = {}): any {
    return {
      ...data,
      _links: {
        self: links.self || '',
        ...links,
      },
    };
  }
}

