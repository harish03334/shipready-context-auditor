import api, { route, fetch } from '@forge/api';

const WEBHOOK_URL = 'https://prabhuuuu1.app.n8n.cloud/webhook/shipready-audit';

function extractPlainText(adfNode) {
  if (!adfNode) return '';
  if (typeof adfNode === 'string') return adfNode;
  if (adfNode.type === 'text' && adfNode.text) return adfNode.text;
  if (Array.isArray(adfNode.content)) {
    return adfNode.content.map(extractPlainText).join(' ').trim();
  }
  return '';
}

function buildAdfComment(reportText, isGo) {
  const badge = isGo ? '✅ SHIPREADY AUDIT: GO' : '🛑 SHIPREADY AUDIT: NO-GO (BLOCKED)';
  const lines = reportText.split('\n').filter((line) => line.trim() !== '');

  return {
    body: {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: badge }]
        },
        ...lines.map((line) => ({
          type: 'paragraph',
          content: [{ type: 'text', text: line }]
        }))
      ]
    }
  };
}

export async function auditReleaseHandler(payload) {
  const ticketKey = (payload.ticketKey || '').trim().toUpperCase();
  if (!ticketKey) {
    return { status: 'error', message: 'Give a Jira ticket key, for example MOB-10.' };
  }

  try {
    // 1. Read live Jira ticket fields
    const jiraRes = await api.asUser().requestJira(
      route`/rest/api/3/issue/${ticketKey}?fields=summary,description,labels`
    );
    if (!jiraRes.ok) {
      return {
        status: 'error',
        message: `Could not read ${ticketKey} (HTTP ${jiraRes.status}). No audit was done.`
      };
    }

    const { fields } = await jiraRes.json();
    const summary = fields.summary || '';
    const description = extractPlainText(fields.description);

    // 2. Send to n8n + Pinecone SOP-2026 RAG workflow
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ticketKey,
        summary,
        description,
        timestamp: new Date().toISOString()
      })
    });

    const responseText = await response.text();
    console.log('n8n response status:', response.status);

    let cleanReport = responseText;
    try {
      const parsed = JSON.parse(responseText);
      if (parsed.scorecard) cleanReport = parsed.scorecard;
    } catch (_) {
      // Fallback to raw text if n8n returned plain text
    }

    // 3. Auto-post audit scorecard comment & status label back to Jira
    let jiraActionStatus = 'Skipped (n8n error)';
    if (response.ok && cleanReport) {
      const isGo = /Verdict:\s*\**\s*GO\b/i.test(cleanReport);


      const commentRes = await api.asUser().requestJira(
        route`/rest/api/3/issue/${ticketKey}/comment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildAdfComment(cleanReport, isGo))
        }
      );

      // Update Jira label (shipready-approved vs shipready-blocked)
      const existingLabels = (fields.labels || []).filter(
        (l) => l !== 'shipready-approved' && l !== 'shipready-blocked'
      );
      const newLabel = isGo ? 'shipready-approved' : 'shipready-blocked';

      await api.asUser().requestJira(route`/rest/api/3/issue/${ticketKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: { labels: [...existingLabels, newLabel] }
        })
      });

      jiraActionStatus = commentRes.ok
        ? `Posted audit comment & applied label '${newLabel}' on ${ticketKey}`
        : `Comment failed (HTTP ${commentRes.status})`;
    }

    return {
      status: response.ok ? 'success' : 'error',
      httpStatus: response.status,
      jiraActionStatus,
      verifiedSummary: summary,
      verifiedDescription: description,
      auditReport: cleanReport
    };
  } catch (error) {
    console.error('Audit failed:', error);
    return { status: 'error', message: `Audit failed: ${error.message}` };
  }
}
