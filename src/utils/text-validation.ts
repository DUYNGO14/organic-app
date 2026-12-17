// Accept Unicode letters (including Vietnamese combining marks) and spaces.
const personNamePattern = /^(?:\p{L}\p{M}*)+(?: +(?:\p{L}\p{M}*)+)*$/u;
const storeNamePattern = /^(?:[\p{L}\p{N}]\p{M}*)+(?: +(?:[\p{L}\p{N}]\p{M}*)+)*$/u;

export const isPersonName = (value: string) => personNamePattern.test(value);
export const isStoreName = (value: string) => storeNamePattern.test(value);
