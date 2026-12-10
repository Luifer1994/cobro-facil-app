export const zodErrorMap = (error) =>
  Object.fromEntries((error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]).reverse())
