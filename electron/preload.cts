import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('focusDesktop', {
  isDesktop: true,
  platform: process.platform,
});
