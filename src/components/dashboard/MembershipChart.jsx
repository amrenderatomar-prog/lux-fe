import React, { memo, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Typography } from '../common';

const MembershipChart = ({ freeUsers = 0, paidUsers = 0 }) => {

    const membershipData = useMemo(() => {

        const totalUsers = freeUsers + paidUsers;

        return [
            {
                name: `${totalUsers ? ((freeUsers / totalUsers) * 100).toFixed(0) : 0}% Free users`,
                value: freeUsers,
                color: '#F2F3F3',
            },
            {
                name: `${totalUsers ? ((paidUsers / totalUsers) * 100).toFixed(0) : 0}% Pro members`,
                value: paidUsers,
                color: '#E0FF82',
            },
        ];

    }, [freeUsers, paidUsers]);

    return (
        <div className="flex items-center">
            <ResponsiveContainer width="70%" height={250}>
                <PieChart>
                    <Pie
                        data={membershipData}
                        cx="45%"
                        cy="60%"
                        innerRadius={45}
                        outerRadius={80}
                        paddingAngle={0}
                        dataKey="value"
                    >
                        {membershipData.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={entry.color}
                            />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>

            <div className="space-y-6 mt-2">
                {membershipData.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                        />
                        <Typography
                            variant="span"
                            type="b4"
                            className="text-xs !font-normal !text-black-500"
                        >
                            {item.name}
                        </Typography>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default memo(MembershipChart);