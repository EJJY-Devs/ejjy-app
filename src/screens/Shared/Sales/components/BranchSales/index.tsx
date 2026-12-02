import { Col, Row, Statistic, Table, Typography } from 'antd';
import { ColumnsType } from 'antd/lib/table/interface';
import { RequestErrors } from 'components';
import { getFullName } from 'ejjy-global';
import { MAX_PAGE_SIZE, refetchOptions, timeRangeTypes } from 'global';
import { useBranchMachines, useQueryParams } from 'hooks';
import _ from 'lodash';
import React, { useEffect, useState } from 'react';
import {
	convertIntoArray,
	formatDateTimeShortMonth,
	formatInPeso,
	formatTimeRange,
} from 'utils';

const columns: ColumnsType = [
	{
		title: 'Machine Name',
		dataIndex: 'machineName',
		fixed: 'left',
		width: 260,
	},
	{ title: 'Payments Received', dataIndex: 'paymentReceived', width: 150 },
	{ title: 'Opening Fund', dataIndex: 'openingFund', width: 150 },
	{ title: 'Cash In', dataIndex: 'cashIn', width: 150 },
	{ title: 'Cash Out', dataIndex: 'cashOut', width: 150 },
	{ title: 'Cash Collection', dataIndex: 'cashCollection', width: 150 },
	{ title: 'Cash On Hand', dataIndex: 'cashOnHand', width: 150 },
	{ title: 'Cash SI', dataIndex: 'cashInvoice', width: 150 },
	{ title: 'Charge SI', dataIndex: 'chargeInvoice', width: 150 },
	{ title: 'Gross Sales of the Day', dataIndex: 'grossSales', width: 150 },
	{ title: 'Returns', dataIndex: 'returns', width: 150 },
	{ title: 'Voids', dataIndex: 'voidedTransactions', width: 150 },
	{ title: 'Discounts', dataIndex: 'discounts', width: 150 },
	{ title: 'VAT Amount (12%)', dataIndex: 'vatAmount', width: 150 },
	{ title: 'Net Sales', dataIndex: 'netSales', width: 150 },
];
const summaryInitialValues = {
	cashInvoice: 0,
	creditSales: 0,
	chargeInvoice: 0,
	cashOut: 0,
	cashIn: 0,
	cashOnHand: 0,
	cashCollection: 0,
	openingFund: 0,
	paymentReceived: 0,
	grossSales: 0,
};

// Maps a `sales` object (of a branch machine or one of its sessions) to the
// table's sales columns.
const getSalesCells = (sales) => ({
	paymentReceived: formatInPeso(Number(sales.total_payments_received)),
	openingFund: formatInPeso(sales.opening_fund),
	cashIn: formatInPeso(sales.cash_in),
	cashOut: formatInPeso(sales.cash_out),
	cashCollection: formatInPeso(sales.cash_collection),
	cashOnHand: formatInPeso(sales.cash_on_hand),
	cashInvoice: formatInPeso(sales.total_cash_sales_payments),
	chargeInvoice: formatInPeso(sales.total_charge_sales_payments),
	grossSales: formatInPeso(sales.gross_sales),
	returns: formatInPeso(sales.returns),
	voidedTransactions: formatInPeso(sales.voided_total),
	discounts: formatInPeso(sales.discount),
	vatAmount: formatInPeso(sales.vat_amount),
	netSales: formatInPeso(sales.net_sales),
});

const renderSessionName = (session) => (
	<>
		<div>{getFullName(session.user)}</div>
		<Typography.Text type="secondary">
			{session.datetime_ended
				? formatTimeRange(session.datetime_started, session.datetime_ended)
				: `${formatDateTimeShortMonth(session.datetime_started)} – Ongoing`}
		</Typography.Text>
	</>
);

interface Props {
	branchId: any;
}

export const BranchSales = ({ branchId }: Props) => {
	// STATES
	const [dataSource, setDataSource] = useState([]);
	const [summary, setSummary] = useState(summaryInitialValues);

	// CUSTOM HOOKS
	const { params } = useQueryParams();
	const {
		data: { branchMachines },
		isFetching: isFetchingBranchMachines,
		isFetched: isBranchMachinesFetched,
		error: branchMachinesError,
	} = useBranchMachines({
		params: {
			branchId,
			pageSize: MAX_PAGE_SIZE,
			salesTimeRange: params.timeRange || timeRangeTypes.DAILY,
			withSessionSales: true,
		},
		options: {
			enabled: !!branchId,
			...refetchOptions,
		},
	});

	// METHODS
	useEffect(() => {
		const newSummary = _.clone(summaryInitialValues);

		const data = branchMachines.map((branchMachine) => {
			newSummary.cashInvoice += Number(
				branchMachine.sales.total_cash_sales_payments,
			);
			newSummary.chargeInvoice += Number(
				branchMachine.sales.total_charge_sales_payments,
			);
			newSummary.cashIn += Number(branchMachine.sales.cash_in);
			newSummary.cashOut += Number(branchMachine.sales.cash_out);
			newSummary.cashOnHand += Number(branchMachine.sales.cash_on_hand);
			newSummary.openingFund += Number(branchMachine.sales.opening_fund);
			newSummary.cashCollection += Number(branchMachine.sales.cash_collection);
			newSummary.paymentReceived += Number(
				branchMachine.sales.total_payments_received,
			);
			newSummary.grossSales += Number(branchMachine.sales.gross_sales);

			// Expandable into one row per cashiering session. An API without
			// session sales omits `sessions`, so the row is not expandable.
			const sessions = branchMachine.sales.sessions || [];

			return {
				key: branchMachine.id,
				machineName: branchMachine.name,
				...getSalesCells(branchMachine.sales),
				children: sessions.length
					? sessions.map((session) => ({
							key: `session-${session.id}`,
							machineName: renderSessionName(session),
							...getSalesCells(session),
					  }))
					: undefined,
			};
		});

		setSummary(newSummary);
		setDataSource(data);
	}, [branchMachines]);

	return (
		<Row gutter={[16, 16]}>
			<Col span={24}>
				<RequestErrors
					errors={convertIntoArray(branchMachinesError)}
					withSpaceBottom
				/>
			</Col>

			<Col span={24}>
				<div className="Summary">
					<Row gutter={[16, 16]}>
						<Col md={4}>
							<Statistic
								title="Gross Sales of the Day"
								value={formatInPeso(summary.grossSales)}
							/>
						</Col>
						<Col md={4}>
							<Statistic
								title="Cash Sales Invoice"
								value={formatInPeso(summary.cashInvoice)}
							/>
						</Col>
						<Col md={4}>
							<Statistic
								title="Charge Sales Invoice"
								value={formatInPeso(summary.chargeInvoice)}
							/>
						</Col>
					</Row>
				</div>
			</Col>

			<Col span={24}>
				<div className="Summary">
					<Row gutter={[16, 16]}>
						<Col md={4}>
							<Statistic
								title="Cash On Hand"
								value={formatInPeso(summary.cashOnHand)}
							/>
						</Col>
						<Col md={4}>
							<Statistic
								title="Payment Received"
								value={formatInPeso(summary.paymentReceived)}
							/>
						</Col>
						<Col md={4}>
							<Statistic
								title="Opening Fund"
								value={formatInPeso(summary.openingFund)}
							/>
						</Col>
						<Col md={4}>
							<Statistic title="Cash In" value={formatInPeso(summary.cashIn)} />
						</Col>
						<Col md={4}>
							<Statistic
								title="Cash Out"
								value={formatInPeso(summary.cashOut)}
							/>
						</Col>
						<Col md={4}>
							<Statistic
								title="Cash Collection"
								value={formatInPeso(summary.cashCollection)}
							/>
						</Col>
					</Row>
				</div>
			</Col>

			<Col span={24}>
				<div style={{ overflowX: 'auto' }}>
					<Table
						columns={columns}
						dataSource={dataSource}
						loading={isFetchingBranchMachines && !isBranchMachinesFetched}
						pagination={false}
						scroll={{ x: 'max-content' }}
						bordered
					/>
				</div>
			</Col>
		</Row>
	);
};
