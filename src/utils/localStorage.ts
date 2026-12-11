import {
	APP_APP_TYPE_KEY,
	APP_EJOURNAL_LAST_EXPORT_PREFIX,
	APP_LOCAL_API_URL_KEY,
	APP_LOCAL_BRANCH_ID_KEY,
	APP_HEAD_OFFICE_TYPE,
	APP_START_NGROK,
	APP_ONLINE_API_KEY_KEY,
	APP_ONLINE_API_URL_KEY,
	APP_ONLINE_BRANCH_ID_KEY,
	APP_RECEIPT_PRINTER_FONT_FAMILY,
	APP_RECEIPT_PRINTER_FONT_SIZE,
	APP_RECEIPT_PRINTER_NAME,
	APP_TAG_PRINTER_FONT_FAMILY,
	APP_TAG_PRINTER_FONT_SIZE,
	APP_TAG_PRINTER_PAPER_HEIGHT,
	APP_TAG_PRINTER_PAPER_WIDTH,
	RECEIPT_DEFAULT_FONT_FAMILY,
	RECEIPT_DEFAULT_FONT_SIZE,
	TAG_DEFAULT_FONT_FAMILY,
	TAG_DEFAULT_FONT_SIZE,
	TAG_DEFAULT_PAPER_HEIGHT,
	TAG_DEFAULT_PAPER_WIDTH,
	APP_BRANCH_KEY_KEY,
	APP_PRODUCTS_IDS,
	APP_BRANCH_PRODUCT_IDS,
	APP_BRANCH_PRODUCT_BALANCE_UPDATE_LOGS_IDS,
	headOfficeTypes,
	appTypes,
	APP_GOOGLE_API_URL_KEY,
} from 'global';

export const getAppType = () =>
	localStorage.getItem(APP_APP_TYPE_KEY) || appTypes.HEAD_OFFICE;

export const getHeadOfficeType = () =>
	Number(localStorage.getItem(APP_HEAD_OFFICE_TYPE));

export const getStartNgrok = () =>
	localStorage.getItem(APP_START_NGROK) === 'true';

export const getBranchKey = () => localStorage.getItem(APP_BRANCH_KEY_KEY);

export const getProductIds = () => localStorage.getItem(APP_PRODUCTS_IDS);

export const getBranchProductIds = () =>
	localStorage.getItem(APP_BRANCH_PRODUCT_IDS);

export const getBranchProductBalanceUpdateLogsIds = () =>
	localStorage.getItem(APP_BRANCH_PRODUCT_BALANCE_UPDATE_LOGS_IDS);

export const getOnlineBranchId = () =>
	localStorage.getItem(APP_ONLINE_BRANCH_ID_KEY);

export const getLocalBranchId = () =>
	localStorage.getItem(APP_LOCAL_BRANCH_ID_KEY);

export const getLocalApiUrl = () => localStorage.getItem(APP_LOCAL_API_URL_KEY);

export const getOnlineApiUrl = () => {
	if (getHeadOfficeType() === headOfficeTypes.TEST) {
		return getLocalApiUrl();
	}

	return localStorage.getItem(APP_ONLINE_API_URL_KEY);
};

// Identifies this PC to the main Head Office. See configureAxios.
export const getOnlineApiKey = () =>
	localStorage.getItem(APP_ONLINE_API_KEY_KEY) || '';

export const getGoogleApiUrl = () => {
	if (getHeadOfficeType() === headOfficeTypes.TEST) {
		return getLocalApiUrl();
	}

	return (
		localStorage.getItem(APP_GOOGLE_API_URL_KEY) ||
		'https://ejjy-api-production-ftmuaasxva-de.a.run.app/v1'
	);
};

// For specific API calls that should use Google API when head office is NOT_MAIN
export const getReportsApiUrl = () => {
	const appType = getAppType();
	const headOfficeType = getHeadOfficeType();

	// If it's head office and NOT main head office, use Google API URL for reports
	if (
		appType === appTypes.HEAD_OFFICE &&
		headOfficeType === headOfficeTypes.NOT_MAIN
	) {
		return getGoogleApiUrl();
	}

	// Otherwise use local API URL
	return getLocalApiUrl();
};

export const getAppReceiptPrinterName = () =>
	localStorage.getItem(APP_RECEIPT_PRINTER_NAME);

export const getAppReceiptPrinterFontFamily = () =>
	localStorage.getItem(APP_RECEIPT_PRINTER_FONT_FAMILY) ||
	RECEIPT_DEFAULT_FONT_FAMILY;

export const getAppReceiptPrinterFontSize = () =>
	localStorage.getItem(APP_RECEIPT_PRINTER_FONT_SIZE) ||
	RECEIPT_DEFAULT_FONT_SIZE;

export const getAppTagPrinterPaperWidth = () =>
	localStorage.getItem(APP_TAG_PRINTER_PAPER_WIDTH) || TAG_DEFAULT_PAPER_WIDTH;

export const getAppTagPrinterPaperHeight = () =>
	localStorage.getItem(APP_TAG_PRINTER_PAPER_HEIGHT) ||
	TAG_DEFAULT_PAPER_HEIGHT;

export const getAppTagPrinterFontFamily = () =>
	localStorage.getItem(APP_TAG_PRINTER_FONT_FAMILY) || TAG_DEFAULT_FONT_FAMILY;

export const getAppTagPrinterFontSize = () =>
	localStorage.getItem(APP_TAG_PRINTER_FONT_SIZE) || TAG_DEFAULT_FONT_SIZE;

// When a branch machine's e-journal export last completed successfully (ISO
// string), or null if it has never been exported. Read by
// useAutoEjournalExport to decide both whether a machine is eligible for
// automatic incremental export (never-exported machines are left for the
// one-time manual backfill in ReportTimeRangeModal) and, when it is, how far
// back that incremental export needs to look.
export const getEjournalLastExportedAt = (branchMachineId: string | number) =>
	localStorage.getItem(`${APP_EJOURNAL_LAST_EXPORT_PREFIX}${branchMachineId}`);

export const setEjournalLastExportedAt = (
	branchMachineId: string | number,
	isoDateTime: string,
) =>
	localStorage.setItem(
		`${APP_EJOURNAL_LAST_EXPORT_PREFIX}${branchMachineId}`,
		isoDateTime,
	);
