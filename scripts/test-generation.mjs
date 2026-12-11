import assert from "node:assert/strict";

process.env.TRIPO_API_KEY = "test-key-not-real";
process.env.TRIPO_MODEL = "v3.5-20261108";

const { default: generateHandler } = await import("../api/generate.js");
const { default: multiviewHandler } = await import("../api/multiview.js");

const originalFetch = globalThis.fetch;
const requests = [];
globalThis.fetch = async (url, options = {}) => {
  requests.push({ url: String(url), options });
  return new Response(JSON.stringify({
    code: 0,
    data: { task_id: "task_unit_test_123" }
  }), {
    status: 200,
    headers: { "content-type": "application/json" }
  });
};

function mockResponse() {
  return {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(value) {
      this.payload = value;
      return this;
    }
  };
}

try {
  const textResponse = mockResponse();
  await generateHandler({
    method: "POST",
    body: {
      mode: "text",
      prompt: "A detailed blue ceramic tea pot with a brass handle and engraved floral patterns",
      style: "realistic",
      quality: "Ultra",
      colorNotes: "deep cobalt blue with gold accents",
      materialNotes: "glazed ceramic and brushed brass",
      autoSize: true,
      modelSeed: 24680
    }
  }, textResponse);

  assert.equal(textResponse.statusCode, 200);
  const textBody = JSON.parse(requests.at(-1).options.body);
  assert.equal(textBody.model, "v3.5-20261108");
  assert.equal(textBody.geometry_quality, "detailed");
  assert.equal(textBody.texture_quality, "extreme");
  assert.equal(textBody.face_limit, 5000000);
  assert.equal(textBody.model_seed, 24680);
  assert.equal(textBody.auto_size, true);
  assert.equal(textBody.pbr, true);
  assert.equal(textBody.texture, true);
  assert.ok(textBody.prompt.includes("deep cobalt blue"));
  assert.ok(textBody.prompt.length <= 1024);
  assert.ok(textBody.negative_prompt.length <= 255);
  console.log("✓ H3.5 text generation settings");

  const gameResponse = mockResponse();
  await generateHandler({
    method: "POST",
    body: {
      mode: "text",
      prompt: "A simple stylized game prop",
      style: "game",
      quality: "Ultra"
    }
  }, gameResponse);
  assert.equal(gameResponse.statusCode, 200);
  assert.equal(JSON.parse(requests.at(-1).options.body).face_limit, 100000);
  console.log("✓ Style-aware polygon budgets");

  const imageResponse = mockResponse();
  await generateHandler({
    method: "POST",
    body: {
      mode: "image",
      fileToken: "file_test_reference_01",
      quality: "High",
      preserveColors: true,
      enhanceImage: true,
      modelSeed: 13579
    }
  }, imageResponse);
  assert.equal(imageResponse.statusCode, 200);
  const imageBody = JSON.parse(requests.at(-1).options.body);
  assert.equal(imageBody.enable_image_autofix, true);
  assert.equal(imageBody.upscale, true);
  assert.equal(imageBody.texture_alignment, "original_image");
  assert.equal(imageBody.model_seed, 13579);
  console.log("✓ Image colour preservation and enhancement");

  const multiResponse = mockResponse();
  await multiviewHandler({
    method: "POST",
    body: {
      views: {
        front: "file_front_001",
        left: "file_left_001",
        back: "file_back_001"
      },
      quality: "High",
      preserveColors: true,
      enhanceImage: true,
      autoSize: true,
      modelSeed: 777
    }
  }, multiResponse);
  assert.equal(multiResponse.statusCode, 200);
  const multiBody = JSON.parse(requests.at(-1).options.body);
  assert.deepEqual(multiBody.inputs, [
    { front: "file_front_001" },
    { left: "file_left_001" },
    { back: "file_back_001" }
  ]);
  assert.equal(multiBody.texture_alignment, "original_image");
  assert.equal(multiBody.upscale, true);
  assert.equal(multiBody.face_limit, 3500000);
  assert.equal(multiBody.model_seed, 777);
  assert.equal(multiBody.auto_size, true);
  console.log("✓ Multi-view reconstruction settings");

  const previousRequestCount = requests.length;
  const invalidSeedResponse = mockResponse();
  await generateHandler({
    method: "POST",
    body: {
      mode: "text",
      prompt: "A simple test object",
      modelSeed: -1
    }
  }, invalidSeedResponse);
  assert.equal(invalidSeedResponse.statusCode, 400);
  assert.equal(requests.length, previousRequestCount);
  console.log("✓ Invalid input rejected before provider request");

  console.log("All generation API tests passed.");
} finally {
  globalThis.fetch = originalFetch;
}
