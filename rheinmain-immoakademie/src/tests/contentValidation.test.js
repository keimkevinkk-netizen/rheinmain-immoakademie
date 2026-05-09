import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContent } from '../utils/contentValidation.js';
test('finds duplicate ids and invalid correct index',()=>{const r=validateContent({modules:[{id:'m1',title:'A',questions:[{id:'q1',question:'?',options:['a','b','c','d'],correctIndex:5},{id:'q1',question:'?',options:['a','b','c','d'],correctIndex:1}],cards:[],simulations:[]}]});assert.equal(r.valid,false);assert.match(r.errors.join(' '),/Doppelte ID/)});
