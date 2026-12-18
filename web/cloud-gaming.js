/* GAUR OS cloud gaming adapter contract.
   A real provider must supply a WebRTC signaling endpoint and a compatible
   remote gaming host. This file intentionally does not pretend to emulate
   Android, provide a GPU, or bypass game anti-cheat/licensing restrictions. */
window.GaurCloudGaming={version:"0.1",status:"provider-required",requirements:["GPU-enabled remote host","WebRTC-compatible video/input streaming","provider authentication/session API","game and anti-cheat compatibility"],async connect(providerUrl){if(!providerUrl||!/^https:\/\//.test(providerUrl))throw new Error("A valid HTTPS provider URL is required.");throw new Error("Provider adapter is not configured. Implement the provider's documented session and WebRTC signaling protocol here.");}};