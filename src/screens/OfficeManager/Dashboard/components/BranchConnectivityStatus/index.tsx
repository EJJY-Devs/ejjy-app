import { Table, Tag } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import { TableHeader } from 'components';
import React, { useMemo } from 'react';

const columns: ColumnsType = [
	{ title: 'Branch', dataIndex: 'branch' },
	{ title: 'Connectivity Status', dataIndex: 'connectivityStatus' },
];

interface Props {
	branches: any[];
}

// Uses the branches already polled by the Dashboard, so no extra request.
export const BranchConnectivityStatus = ({ branches }: Props) => {
	const dataSource = useMemo(
		() =>
			branches.map((branch) => ({
				key: branch.id,
				branch: branch?.name,
				connectivityStatus: branch.is_online ? (
					<Tag color="green">Online</Tag>
				) : (
					<Tag color="red">Offline</Tag>
				),
			})),
		[branches],
	);

	return (
		<>
			<TableHeader
				title="Branch Connectivity Status"
				wrapperClassName="pt-2 px-0"
			/>

			<Table
				columns={columns}
				dataSource={dataSource}
				pagination={false}
				bordered
			/>
		</>
	);
};
