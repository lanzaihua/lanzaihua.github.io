import app, { NotebookPasswordCompute } from '../recovered-gateway/worker.mjs';
import { createRootAcceptance } from './gate.mjs';
import { ROOT_ACCEPTANCE_BACKEND } from './origins.mjs';
export { NotebookPasswordCompute };
export default createRootAcceptance(app, undefined, ROOT_ACCEPTANCE_BACKEND);
