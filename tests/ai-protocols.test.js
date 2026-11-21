const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const file = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', '44-ai-config.js'), 'utf8');
test('AI settings accept custom OpenAI and Anthropic compatible protocols', () => {
  assert.ok(file.includes("custom: { label: '自定义（OpenAI 兼容）'"), '缺少自定义 OpenAI 兼容协议');
  assert.ok(file.includes("'custom-anthropic': { label: '自定义（Anthropic 兼容）'"), '缺少自定义 Anthropic 兼容协议');
  assert.ok(file.includes("if (protocol === 'custom' || protocol === 'custom-anthropic') return [];"), '自定义协议不应套用固定模型列表');
  assert.ok(file.includes("protocol !== 'custom-anthropic'"), '自定义 Anthropic 协议不能走 OpenAI 请求格式');
});
