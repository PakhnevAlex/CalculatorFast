import React from 'react';
import { Handle, Position } from 'reactflow';

export const MaterialNode = ({ data }: { data: { label: string } }) => (
  <div className="p-2 bg-blue-100 border rounded shadow">
    <strong>{data.label}</strong>
    <Handle type="source" position={Position.Right} />
  </div>
);

export const InputNode = ({ data }: { data: { label: string } }) => (
  <div className="p-2 bg-green-100 border rounded shadow">
    <strong>{data.label}</strong>
    <Handle type="source" position={Position.Right} />
  </div>
);

export const MathNode = ({ data }: { data: { label: string } }) => (
  <div className="p-2 bg-yellow-100 border rounded shadow">
    <Handle type="target" position={Position.Left} />
    <strong>{data.label}</strong>
    <Handle type="source" position={Position.Right} />
  </div>
);

export const ResultNode = ({ data }: { data: { label: string } }) => (
  <div className="p-2 bg-red-100 border rounded shadow">
    <Handle type="target" position={Position.Left} />
    <strong>{data.label}</strong>
  </div>
);
