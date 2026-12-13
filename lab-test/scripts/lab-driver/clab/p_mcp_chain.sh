#!/bin/sh
# Participant run, clab MCP chapter: fresh agent copy, wizard, MCP tool. Deletes only leftovers of earlier test copies by name first.
cd "$(dirname "$0")"
set -e
node -e "
const H=require('./human_clab.cjs');(async()=>{for(const x of await H.rows('sn_aia_agent','name=Forecast Variance Neon MCP Lab^ORname=Forecast Variance (Copy)','sys_id',6))console.log('LEFTOVER',(await H.rest('DELETE','table/sn_aia_agent/'+x.sys_id)).status);await new Promise(t=>setTimeout(t,21000));})();"
node p_mcp_agent.cjs > "$LOGS/pm_chain_agent.log"; cat "$LOGS/pm_chain_agent.log"
SETUP_ID=$(grep -a "URL" "$LOGS/pm_chain_agent.log" | sed 's#.*agent-setup/\([0-9a-f]\{32\}\).*#\1#' | tail -1)
echo "SETUP_ID=$SETUP_ID"
SETUP_ID="$SETUP_ID" node p_mcp_tool.cjs
# p_mcp_tool_edit.cjs retired 2026-12-13: the tool is added by hand in p_mcp_tool.cjs
SETUP_ID="$SETUP_ID" node p_mcp_bullet.cjs
node t_mcp_strategy.cjs
node p_mcp_test.cjs
