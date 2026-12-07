import test from 'node:test';
import assert from 'node:assert/strict';
import {parseOutboundRequest} from '../server/utils/outboundRequest.ts';
test('outbound request validates recipient and message',()=>{
 assert.equal(parseOutboundRequest({recipient:'abc',messageBody:'Hello'}),null);
 assert.equal(parseOutboundRequest({recipient:'0712345678',messageBody:''}),null);
 assert.equal(parseOutboundRequest({recipient:'0712345678',messageBody:'Hello',options:{admin:true}}),null);
 assert.ok(parseOutboundRequest({recipient:'0712345678',messageBody:'Hello'}));
});

test('rejects accessor-backed outbound fields without invoking getters',()=>{
 let accessed=false;
 const input={messageBody:'Hello'};
 Object.defineProperty(input,'recipient',{enumerable:true,get(){accessed=true;throw new Error('getter executed')}});
 assert.equal(parseOutboundRequest(input),null);
 assert.equal(accessed,false);
});
test('rejects proxy-backed records when reflection traps throw',()=>{
 const input=new Proxy({recipient:'0712345678',messageBody:'Hello'},{getPrototypeOf(){throw new Error('proxy trap')}});
 assert.equal(parseOutboundRequest(input),null);
});
test('rejects options with hidden or symbol keys',()=>{
 const hidden={};
 Object.defineProperty(hidden,'admin',{value:true});
 const symbolOptions={[Symbol('admin')]:true};
 assert.equal(parseOutboundRequest({recipient:'0712345678',messageBody:'Hello',options:hidden}),null);
 assert.equal(parseOutboundRequest({recipient:'0712345678',messageBody:'Hello',options:symbolOptions}),null);
});
