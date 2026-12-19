import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { api } from '../lib/api.js';

const realAdapter = api.defaults.adapter;

afterEach(() => {
  cleanup();
  localStorage.clear();
  api.defaults.adapter = realAdapter;
});

// jsdom doesn't scroll; the router calls scrollTo after navigating.
window.scrollTo = () => {};

// jsdom has <dialog> but not showModal()/close(); opening it is enough here.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
}
