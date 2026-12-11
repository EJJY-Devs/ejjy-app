import axios, { AxiosRequestConfig } from 'axios';
import _ from 'lodash';
import {
	getAppType,
	getHeadOfficeType,
	getLocalApiUrl,
	getOnlineApiKey,
	getOnlineApiUrl,
} from 'utils';
import {
	GENERIC_BRANCH_ERROR_MESSAGE,
	GENERIC_ERROR_MESSAGE,
	GENERIC_STATUS_500_MESSAGE,
} from './global/constants';
import { appTypes, headOfficeTypes } from './global/types';
import { API_TIMEOUT } from './services';

const getOrigin = (url: string, baseURL?: string) => {
	try {
		return new URL(url, baseURL || undefined).origin;
	} catch (e) {
		return null;
	}
};

// Adds the Head Office key of this PC, only to requests for Head Office
export const addHeadOfficeKey = (config: AxiosRequestConfig) => {
	const key = getOnlineApiKey();
	if (!key) {
		return config;
	}

	const headOfficeUrls = [getOnlineApiUrl()];
	if (
		getAppType() === appTypes.HEAD_OFFICE &&
		getHeadOfficeType() === headOfficeTypes.NOT_MAIN
	) {
		// This PC has no API of its own: its local API is the main Head Office
		headOfficeUrls.push(getLocalApiUrl());
	}

	const origin = getOrigin(config.url || '', config.baseURL);
	if (origin && headOfficeUrls.some((url) => getOrigin(url || '') === origin)) {
		return {
			...config,
			headers: { Authorization: `Key ${key}`, ...config.headers },
		};
	}

	return config;
};

export default function configureAxios() {
	axios.defaults.timeout = API_TIMEOUT;

	axios.interceptors.request.use(addHeadOfficeKey, (error) =>
		Promise.reject(error),
	);

	axios.interceptors.response.use(null, (error) => {
		const modifiedError = { ...error };

		if (error.isAxiosError) {
			if (error.response?.status === 500) {
				modifiedError.errors = [GENERIC_STATUS_500_MESSAGE];
			} else if (error.response?.status === 404) {
				modifiedError.errors = ['Resource not found.'];
			} else if (typeof error?.response?.data === 'string') {
				const dataStr: string = error.response.data;
				const isHtml = dataStr.trimStart().startsWith('<');
				modifiedError.errors = isHtml ? [GENERIC_ERROR_MESSAGE] : [dataStr];
			} else if (typeof error?.response?.data === 'object') {
				modifiedError.errors = _.flatten(_.values(error?.response?.data));
			} else if (error?.config.baseURL !== getOnlineApiUrl()) {
				modifiedError.errors = [GENERIC_BRANCH_ERROR_MESSAGE];
			} else {
				modifiedError.errors = [GENERIC_ERROR_MESSAGE];
			}
		}

		return Promise.reject(modifiedError);
	});
}
