import "./PilotAddAccount.css";
import CustomSelect from "../CustomSelect/CustomSelect";

import React from "react";
import { useState } from "react";

const uri = import.meta.env.VITE_URI_ROOT_API;
const serect = import.meta.env.VITE_SERECT_KEY;

export default function PilotAddAccount() {
  const [code, setCode] = useState("");
  const [dataList, setDataList] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [checked, setChecked] = useState(false);
  const [customer, setCustomer] = useState("");
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [account, setAccount] = useState("");
  const [action, setAction] = useState("create");

  function messageErr(textErr) {
    setError(textErr);
    setTimeout(() => {
      setError("");
    }, 1500);
  }
  function messageSubmit(text) {
    setMessage(text);
    setTimeout(() => {
      setMessage("");
    }, 1500);
  }
  const resetInput = () => {
    setId("");
    setName("");
    setAccount("");
  };

  async function handleFetch() {
    setDataList([]);
    setError("");
    setMessage("");

    if (!code) {
      messageErr("Error!!!");
      return;
    }

    try {
      const res = await fetch(`${uri}/api/v1/pilot/account`, {
        headers: { "x-api-serect": serect, "x-security-code": code },
      });
      const data = await res.json();

      if (!data.ok) throw new Error(data.error);

      const list = data?.data;
      setDataList(list);
      setId(data?.data[0].id);
      messageSubmit("Successfuly!");
    } catch (err) {
      console.log(err);
      messageErr("Failed!!");
    }
  }

  async function handleAddAccount() {
    setError("");
    setMessage("");

    if ((!id && !account) || (!name && !account)) {
      messageErr("Error!!!");
      return;
    }

    try {
      const body = checked
        ? { name: name, accounts: account.split(",") }
        : { id: id, account: account };

      const res = await fetch(`${uri}/api/v1/pilot/add-account`, {
        method: "POST",
        headers: {
          "x-api-serect": serect,
          "x-security-code": code,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!data.updated) return messageErr("Created Failed!!");

      messageSubmit("Created success!");
      resetInput();
    } catch (err) {
      console.log(err);
      messageErr("Failed!!");
    }
  }
  async function handleDelAccount() {
    setError("");
    setMessage("");

    if (!id && !account) {
      messageErr("Error!!!");
      return;
    }

    try {
      const body = checked ? { id: id } : { id: id, account: account };

      const res = await fetch(`${uri}/api/v1/pilot/delete-account`, {
        method: "DELETE",
        headers: {
          "x-api-serect": serect,
          "x-security-code": code,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!data.deleted) return messageErr("Deleted Failed!!");

      messageSubmit("Deleted success!");
      resetInput();
    } catch (err) {
      console.log(err);
      messageErr("Failed!!");
    }
  }

  return (
    <div className="pitlot-add-account flex">
      <div className="security_check flex">
        <input
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          name="password"
          autoComplete="current-password"
          className="input_code"
        ></input>
        <button onClick={() => handleFetch()} disabled={code === ""}>
          start
        </button>
      </div>
      {error && <p style={{ color: "var(--accent_2)" }}>{error}</p>}
      {message && <p style={{ color: "var(--accent)" }}>{message}</p>}
      <div className="select_box flex">
        <CustomSelect
          data={dataList}
          value={customer}
          onChange={(newVal) => {
            setCustomer(newVal);
          }}
          changeId={(newId) => {
            setId(newId);
          }}
        />
      </div>
      <div className="action-account flex">
        <label htmlFor="create" className="add-account flex">
          <input
            id="create"
            type="radio"
            checked={action === "create"}
            onChange={() => setAction("create")}
            name="action_account"
          />
          <span>Create</span>
        </label>
        <label htmlFor="delete" className="add-account flex">
          <input
            id="delete"
            type="radio"
            checked={action === "delete"}
            onChange={() => setAction("delete")}
            name="action_account"
          />
          <span>Delete</span>
        </label>
      </div>
      <label htmlFor="add-acc" className="add-account flex">
        <input
          id="add-acc"
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
        <span>
          {checked
            ? `${action === "create" ? "add to" : "delele"} customer`
            : `${action === "create" ? "add to" : "delele"} account`}
        </span>
      </label>

      <form className="form-action">
        {action === "create" && (
          <div className="form-item flex">
            {checked ? (
              <label>
                <span>Name</span>
                <input
                  type="text"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            ) : (
              <label>
                <span>ID</span>
                <input
                  type="text"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  name="id"
                />
              </label>
            )}

            <label>
              <span>Account</span>
              <input
                type="text"
                name="account"
                value={account}
                onChange={(e) => setAccount(e.target.value.toLocaleUpperCase())}
              />
            </label>
          </div>
        )}
        {action === "delete" && (
          <div className="form-item flex">
            {checked ? (
              <label>
                <span>ID</span>
                <input
                  type="text"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  name="id"
                />
              </label>
            ) : (
              <>
                <label>
                  <span>ID</span>
                  <input
                    type="text"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    name="id"
                  />
                </label>
                <label>
                  <span>Account</span>
                  <input
                    type="text"
                    name="account"
                    value={account}
                    onChange={(e) =>
                      setAccount(e.target.value.toLocaleUpperCase())
                    }
                  />
                </label>
              </>
            )}
          </div>
        )}
        <div className="form_btn flex">
          <button
            type="submit"
            disabled={account === ""}
            onClick={(e) => {
              e.preventDefault();
              action === "create" ? handleAddAccount() : handleDelAccount();
            }}
          >
            submit
          </button>
        </div>
      </form>
    </div>
  );
}
