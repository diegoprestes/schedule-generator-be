export function main(): void {
  console.log('schedule-generator-be');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
