
export const legacyDefaultAvatar =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCBnRUjP0qO3tNOPcNjl47A1IGFPy3ox4mXkdGW2JqSLyD0HeO3vofbFDtKMaiTzmIlCyNMG8cre7H_D1oa27UPZXKtF_0bQK41V8sfkeOEup6_vvmWPSfjpC50lRAG19RDgxLBd7LPZeR9-cyug60W2WUzeJxrAad60ryN0T3o6xFcvc3FwvJP_HGqk1IivqcAoY9Cp4yLkCsolJz5TDGrRnF0SyEhL3MWVcWLzYU";

export function getUserAvatarUri(value: unknown) {
  const uri = typeof value === "string" ? value.trim() : "";
  return uri && uri !== legacyDefaultAvatar ? uri : undefined;
}
