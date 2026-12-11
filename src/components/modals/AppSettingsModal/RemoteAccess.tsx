import { Alert, Col, message, Modal, Switch, Table, Typography } from 'antd';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { Label } from '../../elements';

let ipcRenderer;
if (window.require) {
	const electron = window.require('electron');
	ipcRenderer = electron.ipcRenderer;
}

const accessModes = {
	WATCH: 'watch',
	REQUIRE: 'require',
};

const RECENT_DAYS = 7;

interface Caller {
	address: string;
	description: string;
	last_seen: string;
	reason: string;
	branch_id?: number;
}

interface Access {
	key: string;
	mode: string;
	callers: Caller[];
}

const columns = [
	{
		title: 'PC',
		key: 'pc',
		render: (caller: Caller) => (
			<>
				{caller.description}
				{caller.branch_id ? ` (branch ${caller.branch_id})` : ''}
				<br />
				<Typography.Text type="secondary">{caller.address}</Typography.Text>
			</>
		),
	},
	{ title: 'Problem', dataIndex: 'reason' },
	{
		title: 'Last Seen',
		dataIndex: 'last_seen',
		render: (value: string) => dayjs(value).format('MM/DD/YYYY h:mm A'),
	},
];

// The main Head Office's own key, and which PCs do not use it yet
export const RemoteAccess = () => {
	// STATES
	const [access, setAccess] = useState<Access | null>(null);
	const [isSaving, setIsSaving] = useState(false);

	// METHODS
	useEffect(() => {
		let isMounted = true;

		ipcRenderer
			?.invoke('getRemoteAccess')
			.then((data) => {
				if (isMounted) {
					setAccess(data);
				}
			})
			.catch(() => {
				// No-op: the section stays hidden
			});

		return () => {
			isMounted = false;
		};
	}, []);

	if (!access) {
		return null;
	}

	const oldest = dayjs().subtract(RECENT_DAYS, 'day');
	const callers = access.callers.filter(({ last_seen: lastSeen }) =>
		dayjs(lastSeen).isAfter(oldest),
	);
	const isRequired = access.mode !== accessModes.WATCH;

	const saveMode = async (mode: string) => {
		setIsSaving(true);
		try {
			setAccess(await ipcRenderer.invoke('setRemoteAccessMode', mode));
			message.success('Head Office access was updated successfully');
		} catch (e) {
			message.error('Failed to update Head Office access');
		} finally {
			setIsSaving(false);
		}
	};

	const handleChange = (checked: boolean) => {
		if (!checked) {
			saveMode(accessModes.WATCH);
			return;
		}

		Modal.confirm({
			title: 'Require the Head Office key?',
			content:
				callers.length > 0
					? `${callers.length} PC(s) in the list do not use the key yet. They will stop syncing with Head Office until they do.`
					: 'PCs without the key will not be able to connect to Head Office.',
			okText: 'Require',
			onOk: () => saveMode(accessModes.REQUIRE),
		});
	};

	return (
		<Col span={24}>
			<Label label="Head Office Key" spacing />
			<Typography.Paragraph
				className="mb-1"
				copyable={{ text: access.key, tooltips: ['Copy key', 'Copied'] }}
			>
				Enter this key in App Settings on every Back Office and other Head
				Office PC.
			</Typography.Paragraph>

			<Label label="Require Key From Other PCs" spacing />
			<Switch checked={isRequired} loading={isSaving} onChange={handleChange} />

			{callers.length > 0 ? (
				<Table
					className="mt-2"
					columns={columns}
					dataSource={callers}
					pagination={{ pageSize: 5, hideOnSinglePage: true }}
					rowKey={({ address, description }) => `${address}|${description}`}
					size="small"
				/>
			) : (
				<Alert
					className="mt-2"
					message={`No PC connected without the key in the last ${RECENT_DAYS} days.`}
					type="success"
					showIcon
				/>
			)}
		</Col>
	);
};
