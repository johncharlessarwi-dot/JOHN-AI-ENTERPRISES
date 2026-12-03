import { normalizeTanzaniaPhone } from './phoneNormalization';
import { validateOutgoingText } from './outboundLength';

function ownDataValue(source: object, key: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(source, key);
  if (!descriptor) return undefined;
  if (!Object.hasOwn(descriptor, 'value')) throw new TypeError('Accessor-backed request field');
  return descriptor.value;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function parseOutboundRequest(input: unknown): { recipient: string; messageBody: string; options: Record<string, never> } | null {
  try {
    if (!isPlainRecord(input)) return null;
    const recipientInput = ownDataValue(input, 'recipient');
    const messageBody = ownDataValue(input, 'messageBody');
    const options = ownDataValue(input, 'options');
    if (typeof recipientInput !== 'string' || typeof messageBody !== 'string') return null;

    const recipient = normalizeTanzaniaPhone(recipientInput);
    if (!recipient || !validateOutgoingText(messageBody)) return null;

    if (options !== undefined && options !== null) {
      if (!isPlainRecord(options) || Reflect.ownKeys(options).length !== 0) return null;
    }
    return { recipient, messageBody, options: {} };
  } catch {
    // Untrusted proxy traps and reflection errors must fail closed.
    return null;
  }
}
