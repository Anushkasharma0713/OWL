import axios from 'axios';
import { CasperMCPClient, MCPError } from '../agent/mcp-client';
import { CasperEventListener } from '../agent/event-listener';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('CasperMCPClient', () => {
  const client = new CasperMCPClient(
    'https://mcp.casper.network',
    'https://mcp.cspr.trade',
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('getAccountBalance should return formatted balance', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        result: {
          balance: '2450000 CSPR',
          staked: '1200000 CSPR',
          delegations: 3,
          transfers: 147,
        },
      },
    });

    const result = await client.getAccountBalance('01abc');
    expect(result.balance).toBe('2450000 CSPR');
    expect(result.staked).toBe('1200000 CSPR');
    expect(result.delegations).toBe(3);
  });

  test('getSwapQuote should return a valid quote', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        result: {
          amount_out: '9847.32 sCSPR',
          price_impact: '0.12%',
          route: 'CSPR → WCSPR → sCSPR',
          min_received: '9552.90 sCSPR',
        },
      },
    });

    const quote = await client.getSwapQuote('CSPR', 'sCSPR', '10000');
    expect(quote.amount_out).toBe('9847.32 sCSPR');
    expect(quote.price_impact).toBe('0.12%');
    expect(quote.route).toBe('CSPR → WCSPR → sCSPR');
    expect(quote.min_received).toBe('9552.90 sCSPR');
  });

  test('callMCP should throw MCPError on error response', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        error: { code: -32600, message: 'Invalid request' },
      },
    });

    await expect(client.getAccountBalance('01abc')).rejects.toMatchObject({
      name: 'MCPError',
      message: 'Invalid request',
    });
  });
});

describe('CasperEventListener', () => {
  test('event listener should fire onDeploy callback', () => {
    const events: unknown[] = [];
    const listener = new CasperEventListener('http://localhost:7777', (event) => {
      events.push(event);
    });

    const onDeploy = jest.fn();
    listener.onDeploy(onDeploy);

    listener.handleRawMessage(
      JSON.stringify({
        type: 'Deploy',
        hash: 'deploy-hash-123',
        timestamp: '2026-06-27T00:00:00.000Z',
        status: 'success',
      }),
    );

    expect(onDeploy).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'Deploy',
        hash: 'deploy-hash-123',
      }),
    );
    expect(events).toHaveLength(1);
  });
});
