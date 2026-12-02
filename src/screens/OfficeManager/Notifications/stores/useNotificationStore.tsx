import create from 'zustand';
import { createDtrSlice } from './createDtrSlice';

export const useNotificationStore = create<any>()((...a) => ({
	...createDtrSlice(...a),
}));
