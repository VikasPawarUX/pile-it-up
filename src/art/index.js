// Every drawing by name.
import { OBJECTS } from './objects.js';
export const draw = kind => OBJECTS[kind]();
