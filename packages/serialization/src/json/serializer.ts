/**
 * JSON Serializer
 * Default JSON serialization
 */
export class JsonSerializer {
  serialize(data: any): any {
    return JSON.parse(JSON.stringify(data));
  }
}

