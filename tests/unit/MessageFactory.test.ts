import { MessageFactory } from '../../src/utils';

describe('MessageFactory', () => {
  describe('create', () => {
    it('should create a message with generated ID', () => {
      const message = MessageFactory.create('test.type', { data: 'test' });

      expect(message.id).toBeDefined();
      expect(message.type).toBe('test.type');
      expect(message.payload).toEqual({ data: 'test' });
      expect(message.timestamp).toBeDefined();
      expect(typeof message.timestamp).toBe('number');
    });

    it('should create a message with metadata', () => {
      const metadata = { source: 'test', version: 1 };
      const message = MessageFactory.create('test.type', { data: 'test' }, metadata);

      expect(message.metadata).toEqual(metadata);
    });

    it('should generate unique IDs', () => {
      const message1 = MessageFactory.create('test', {});
      const message2 = MessageFactory.create('test', {});

      expect(message1.id).not.toBe(message2.id);
    });
  });

  describe('createWithId', () => {
    it('should create a message with custom ID', () => {
      const customId = 'custom-id-123';
      const message = MessageFactory.createWithId(customId, 'test.type', { data: 'test' });

      expect(message.id).toBe(customId);
      expect(message.type).toBe('test.type');
      expect(message.payload).toEqual({ data: 'test' });
    });

    it('should create a message with custom ID and metadata', () => {
      const customId = 'custom-id-456';
      const metadata = { priority: 'high' };
      const message = MessageFactory.createWithId(
        customId,
        'test.type',
        { data: 'test' },
        metadata
      );

      expect(message.id).toBe(customId);
      expect(message.metadata).toEqual(metadata);
    });
  });
});
